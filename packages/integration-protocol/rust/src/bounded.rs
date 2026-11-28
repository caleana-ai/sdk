use schemars::{JsonSchema, r#gen::SchemaGenerator, schema::Schema};
use serde::{Deserialize, Deserializer, Serialize, de::Error};

/// Identical to the TypeScript contract predicate, without normalizing content.
pub fn blank(value: &str) -> bool {
    value.chars().all(|c| matches!(c, '\u{0009}'..='\u{000d}' | '\u{0020}' | '\u{0085}' | '\u{00a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}' | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}'))
}

/// Bounds apply during deserialization as well as in the exported JSON Schema.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct Text<const MIN: usize, const MAX: usize>(String);
impl<const MIN: usize, const MAX: usize> Text<MIN, MAX> {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}
impl<const MIN: usize, const MAX: usize> TryFrom<String> for Text<MIN, MAX> {
    type Error = &'static str;
    fn try_from(value: String) -> Result<Self, Self::Error> {
        if !(MIN..=MAX).contains(&value.chars().count()) {
            return Err("invalid text length");
        }
        Ok(Self(value))
    }
}
impl<'de, const MIN: usize, const MAX: usize> Deserialize<'de> for Text<MIN, MAX> {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        Self::try_from(value).map_err(D::Error::custom)
    }
}
impl<const MIN: usize, const MAX: usize> JsonSchema for Text<MIN, MAX> {
    fn schema_name() -> String {
        format!("Text{MIN}To{MAX}")
    }
    fn json_schema(_: &mut SchemaGenerator) -> Schema {
        serde_json::from_value(serde_json::json!({"type":"string","minLength":MIN,"maxLength":MAX}))
            .unwrap()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct Integer<const MIN: i64, const MAX: i64>(i64);
impl<const MIN: i64, const MAX: i64> Integer<MIN, MAX> {
    pub fn value(&self) -> i64 {
        self.0
    }
}
impl<const MIN: i64, const MAX: i64> TryFrom<i64> for Integer<MIN, MAX> {
    type Error = &'static str;
    fn try_from(value: i64) -> Result<Self, Self::Error> {
        if !(MIN..=MAX).contains(&value) {
            return Err("integer outside bounds");
        }
        Ok(Self(value))
    }
}
impl<const MIN: i64, const MAX: i64> TryFrom<f64> for Integer<MIN, MAX> {
    type Error = &'static str;
    fn try_from(value: f64) -> Result<Self, Self::Error> {
        if !value.is_finite() || value.fract() != 0.0 || value < MIN as f64 || value > MAX as f64 {
            return Err("integer outside bounds");
        }
        Self::try_from(value as i64)
    }
}
impl<'de, const MIN: i64, const MAX: i64> Deserialize<'de> for Integer<MIN, MAX> {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = f64::deserialize(deserializer)?;
        Self::try_from(value).map_err(D::Error::custom)
    }
}
impl<const MIN: i64, const MAX: i64> JsonSchema for Integer<MIN, MAX> {
    fn schema_name() -> String {
        format!("Integer{MIN}To{MAX}")
    }
    fn json_schema(_: &mut SchemaGenerator) -> Schema {
        serde_json::from_value(serde_json::json!({"type":"integer","minimum":MIN,"maximum":MAX}))
            .unwrap()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct Fraction(f64);
impl Fraction {
    pub fn value(&self) -> f64 {
        self.0
    }
}
impl TryFrom<f64> for Fraction {
    type Error = &'static str;
    fn try_from(value: f64) -> Result<Self, Self::Error> {
        if !value.is_finite() || !(0.0..=1.0).contains(&value) {
            return Err("invalid normalized coordinate");
        }
        Ok(Self(value))
    }
}
impl<'de> Deserialize<'de> for Fraction {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = f64::deserialize(deserializer)?;
        Self::try_from(value).map_err(D::Error::custom)
    }
}
impl JsonSchema for Fraction {
    fn schema_name() -> String {
        "Fraction".into()
    }
    fn json_schema(_: &mut SchemaGenerator) -> Schema {
        serde_json::from_value(serde_json::json!({"type":"number","minimum":0,"maximum":1}))
            .unwrap()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct List<T, const MIN: usize, const MAX: usize>(Vec<T>);
impl<T, const MIN: usize, const MAX: usize> List<T, MIN, MAX> {
    pub fn items(&self) -> &[T] {
        &self.0
    }
}
impl<T, const MIN: usize, const MAX: usize> TryFrom<Vec<T>> for List<T, MIN, MAX> {
    type Error = &'static str;
    fn try_from(value: Vec<T>) -> Result<Self, Self::Error> {
        if !(MIN..=MAX).contains(&value.len()) {
            return Err("list outside bounds");
        }
        Ok(Self(value))
    }
}
impl<'de, T: Deserialize<'de>, const MIN: usize, const MAX: usize> Deserialize<'de>
    for List<T, MIN, MAX>
{
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        struct BoundedSequence<T, const MIN: usize, const MAX: usize>(std::marker::PhantomData<T>);
        impl<'de, T: Deserialize<'de>, const MIN: usize, const MAX: usize> serde::de::Visitor<'de>
            for BoundedSequence<T, MIN, MAX>
        {
            type Value = List<T, MIN, MAX>;
            fn expecting(&self, formatter: &mut std::fmt::Formatter) -> std::fmt::Result {
                formatter.write_str("a bounded sequence")
            }
            fn visit_seq<A: serde::de::SeqAccess<'de>>(
                self,
                mut sequence: A,
            ) -> Result<Self::Value, A::Error> {
                let mut values = Vec::new();
                while let Some(value) = sequence.next_element()? {
                    if values.len() == MAX {
                        return Err(A::Error::custom("list outside bounds"));
                    }
                    values.push(value);
                }
                List::try_from(values).map_err(A::Error::custom)
            }
        }
        deserializer.deserialize_seq(BoundedSequence::<T, MIN, MAX>(std::marker::PhantomData))
    }
}
impl<T: JsonSchema, const MIN: usize, const MAX: usize> JsonSchema for List<T, MIN, MAX> {
    fn schema_name() -> String {
        format!("{}List{MIN}To{MAX}", T::schema_name())
    }
    fn json_schema(generator: &mut SchemaGenerator) -> Schema {
        let item = generator.subschema_for::<T>();
        serde_json::from_value(
            serde_json::json!({"type":"array","items":item,"minItems":MIN,"maxItems":MAX}),
        )
        .unwrap()
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(transparent)]
pub struct Id(uuid::Uuid);
impl From<uuid::Uuid> for Id {
    fn from(value: uuid::Uuid) -> Self {
        Self(value)
    }
}
impl Id {
    pub fn value(&self) -> uuid::Uuid {
        self.0
    }
}
impl TryFrom<&str> for Id {
    type Error = &'static str;
    fn try_from(value: &str) -> Result<Self, Self::Error> {
        let id = uuid::Uuid::parse_str(value).map_err(|_| "invalid UUID")?;
        if id.to_string() != value {
            return Err("noncanonical UUID");
        }
        Ok(Self(id))
    }
}
impl<'de> Deserialize<'de> for Id {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        Self::try_from(value.as_str()).map_err(D::Error::custom)
    }
}
impl JsonSchema for Id {
    fn schema_name() -> String {
        "Id".into()
    }
    fn json_schema(_: &mut SchemaGenerator) -> Schema {
        serde_json::from_value(serde_json::json!({"type":"string","format":"uuid","pattern":"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"})).unwrap()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct UtcTimestamp(String);
impl UtcTimestamp {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}
impl TryFrom<String> for UtcTimestamp {
    type Error = &'static str;
    fn try_from(value: String) -> Result<Self, Self::Error> {
        let date = chrono::DateTime::parse_from_rfc3339(&value).map_err(|_| "invalid timestamp")?;
        if value.len() != 24
            || date.timestamp_subsec_millis() >= 1000
            || date
                .with_timezone(&chrono::Utc)
                .to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
                != value
        {
            return Err("noncanonical timestamp");
        }
        Ok(Self(value))
    }
}
impl<'de> Deserialize<'de> for UtcTimestamp {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        Self::try_from(value).map_err(D::Error::custom)
    }
}
impl JsonSchema for UtcTimestamp {
    fn schema_name() -> String {
        "UtcTimestamp".into()
    }
    fn json_schema(_: &mut SchemaGenerator) -> Schema {
        serde_json::from_value(serde_json::json!({"type":"string","format":"date-time","pattern":r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$"})).unwrap()
    }
}

pub fn present<'de, D: Deserializer<'de>, T: Deserialize<'de>>(
    deserializer: D,
) -> Result<Option<T>, D::Error> {
    T::deserialize(deserializer).map(Some)
}

#[derive(Debug, Clone, Serialize)]
#[serde(transparent)]
pub struct NullableId(pub Option<Id>);
impl<'de> Deserialize<'de> for NullableId {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = serde_json::Value::deserialize(deserializer)?;
        if value.is_null() {
            return Ok(Self(None));
        }
        serde_json::from_value(value)
            .map(|id| Self(Some(id)))
            .map_err(|_| D::Error::custom("invalid context identity"))
    }
}
impl JsonSchema for NullableId {
    fn schema_name() -> String {
        "NullableId".into()
    }
    fn json_schema(generator: &mut SchemaGenerator) -> Schema {
        Option::<Id>::json_schema(generator)
    }
}

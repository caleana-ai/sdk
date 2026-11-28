import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseDesktopDecision} from "./desktop.js";
const vectors: {name:string;wire:string;valid:boolean}[]=JSON.parse(readFileSync(new URL("../../fixtures/workflow/desktop-decision-vectors.json",import.meta.url),"utf8"));
for(const vector of vectors)test(`desktop decision: ${vector.name}`,()=>assert.equal(parseDesktopDecision(JSON.parse(vector.wire)).ok,vector.valid));

import { decodeContract } from "./json-wire.js";
import {
  parseDesktopAction,
  parseDesktopObservation,
  parseStagedBatch,
  parseDispatchReceipt,
  parseStepVerification,
} from "./desktop.js";

export const decodeDesktopAction = (wire: string) =>
  decodeContract(wire, parseDesktopAction);
export const decodeDesktopObservation = (wire: string) =>
  decodeContract(wire, parseDesktopObservation);
export const decodeStagedBatch = (wire: string) =>
  decodeContract(wire, parseStagedBatch);
export const decodeDispatchReceipt = (wire: string) =>
  decodeContract(wire, parseDispatchReceipt);
export const decodeStepVerification = (wire: string) =>
  decodeContract(wire, parseStepVerification);

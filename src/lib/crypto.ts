import "server-only";
import { env } from "./env";

const IV_BYTES = 12;

function keyMaterial(): Buffer {
  const buf = Buffer.from(env.encryptionKey, "base64");
  if (buf.length !== 32) throw new Error("ENCRYPTION_KEY 32 bayt olmalı (openssl rand -base64 32).");
  return buf;
}

export async function encryptSecret(plain: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await crypto.subtle.importKey("raw", new Uint8Array(keyMaterial()), { name: "AES-GCM" }, false, ["encrypt"]);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plain));
  return `${Buffer.from(iv).toString("base64url")}.${Buffer.from(cipher).toString("base64url")}`;
}

export async function decryptSecret(packed: string): Promise<string> {
  const dot = packed.indexOf(".");
  if (dot < 1) throw new Error("Geçersiz şifreli değer.");
  const iv = Buffer.from(packed.slice(0, dot), "base64url");
  const data = Buffer.from(packed.slice(dot + 1), "base64url");
  const key = await crypto.subtle.importKey("raw", new Uint8Array(keyMaterial()), { name: "AES-GCM" }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(plain);
}
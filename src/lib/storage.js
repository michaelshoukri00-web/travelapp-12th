import * as FileSystem from "expo-file-system/legacy";
import { decode } from "base64-arraybuffer";

import { isSupabaseConfigured, supabase } from "./supabase";

export function cleanPath(value) {
  return String(value || "file")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function uploadLocalUri(bucket, path, uri, contentType = "application/octet-stream") {
  if (!isSupabaseConfigured) {
    return { path, publicUrl: uri };
  }

  const base64 = await readLocalUriAsBase64(uri);

  const { error } = await supabase.storage.from(bucket).upload(path, decode(base64), {
    contentType,
    upsert: true
  });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}

export async function readLocalUriAsBase64(uri) {
  return FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64
  });
}

export async function ensureDirectoryAsync(directory) {
  const info = await FileSystem.getInfoAsync(directory);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  }
}

export async function cacheRemoteFile(remoteUrl, localName) {
  const directory = `${FileSystem.documentDirectory}offline-maps/`;
  await ensureDirectoryAsync(directory);
  const localUri = `${directory}${cleanPath(localName)}`;
  const info = await FileSystem.getInfoAsync(localUri);
  if (info.exists) {
    return localUri;
  }
  const result = await FileSystem.downloadAsync(remoteUrl, localUri);
  return result.uri;
}

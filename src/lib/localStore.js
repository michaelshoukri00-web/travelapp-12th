import AsyncStorage from "@react-native-async-storage/async-storage";

const prefix = "travelapp12th:";

export async function loadJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(prefix + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn("Local load failed", key, error);
    return fallback;
  }
}

export async function saveJson(key, value) {
  try {
    await AsyncStorage.setItem(prefix + key, JSON.stringify(value));
    return value;
  } catch (error) {
    console.warn("Local save failed", key, error);
    return value;
  }
}

export async function removeJson(key) {
  try {
    await AsyncStorage.removeItem(prefix + key);
  } catch (error) {
    console.warn("Local remove failed", key, error);
  }
}

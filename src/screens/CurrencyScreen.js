import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

const currencies = ["USD", "EGP", "EUR", "AED", "TRY", "JPY", "GBP"];

export function CurrencyScreen() {
  const { exchangeRates, updateExchangeRates } = useTravel();
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EGP");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const converted = useMemo(() => {
    const numeric = Number(amount) || 0;
    const fromRate = exchangeRates.rates[from] || 1;
    const toRate = exchangeRates.rates[to] || 1;
    return (numeric / fromRate) * toRate;
  }, [amount, exchangeRates, from, to]);

  async function refreshRates() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("https://open.er-api.com/v6/latest/USD");
      const json = await response.json();
      if (!json.rates) {
        throw new Error("Exchange API did not return rates.");
      }
      await updateExchangeRates({
        base: "USD",
        updatedAt: new Date().toISOString(),
        rates: currencies.reduce((rates, code) => {
          rates[code] = json.rates[code] || exchangeRates.rates[code] || 1;
          return rates;
        }, {})
      });
      setMessage("Rates refreshed and cached.");
    } catch (error) {
      setMessage(`Using cached rates. ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="cached" message={message} tone={message.startsWith("Using") ? "warning" : "info"} /> : null}
      <Card>
        <AppText variant="title">Currency Converter</AppText>
        <FormField label="Amount" value={amount} onChangeText={setAmount} keyboardType="numeric" />
        <View style={styles.row}>
          <CurrencyPicker label="From" value={from} onChange={setFrom} />
          <CurrencyPicker label="To" value={to} onChange={setTo} />
        </View>
        <View style={styles.result}>
          <AppText variant="hero">{converted.toFixed(2)}</AppText>
          <AppText muted>{to}</AppText>
        </View>
        <Button label="Refresh rates" icon="cloud-refresh" onPress={refreshRates} loading={busy} />
        <AppText muted>Cached: {new Date(exchangeRates.updatedAt).toLocaleString()}</AppText>
      </Card>
    </Screen>
  );
}

function CurrencyPicker({ label, value, onChange }) {
  return (
    <View style={styles.picker}>
      <AppText variant="caption" muted>{label}</AppText>
      <View style={styles.currencyRow}>
        {currencies.map((code) => (
          <Button
            key={code}
            label={code}
            variant={value === code ? "primary" : "ghost"}
            onPress={() => onChange(code)}
            style={styles.currencyButton}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 12
  },
  picker: {
    gap: 8
  },
  currencyRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  currencyButton: {
    minWidth: 74
  },
  result: {
    alignItems: "center",
    paddingVertical: 16
  }
});

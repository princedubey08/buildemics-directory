import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    spark: "#5C1FD0", deep: "#2F1AA3", lilac: "#BA8CEE",
    ink: "#252829", chalk: "#F1F5F6", lavender: "#F4F2FF"
  } } }
} satisfies Config;

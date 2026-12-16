import { validateEnv } from "./env.validation";

describe("validateEnv", () => {
  const valid = {
    NODE_ENV: "development",
    API_PORT: "4000",
    WEB_ORIGIN: "http://localhost:3000",
    DATABASE_URL: "postgresql://user:pass@localhost:5432/db?schema=public",
  };

  it("accepts a valid configuration", () => {
    const result = validateEnv(valid);
    expect(result.API_PORT).toBe(4000);
    expect(result.WEB_ORIGIN).toBe("http://localhost:3000");
  });

  it("rejects a non-numeric port", () => {
    expect(() => validateEnv({ ...valid, API_PORT: "abc" })).toThrow();
  });

  it("rejects an origin with a trailing slash", () => {
    expect(() => validateEnv({ ...valid, WEB_ORIGIN: "http://localhost:3000/" })).toThrow();
  });

  it("rejects an unknown environment", () => {
    expect(() => validateEnv({ ...valid, NODE_ENV: "staging" })).toThrow();
  });

  it("rejects a non-postgres database url", () => {
    expect(() => validateEnv({ ...valid, DATABASE_URL: "mysql://localhost/db" })).toThrow();
  });

  it("rejects missing variables", () => {
    expect(() => validateEnv({})).toThrow();
  });
});

import "reflect-metadata";
import { plainToInstance } from "class-transformer";
import { IsIn, IsInt, Matches, Max, Min, validateSync } from "class-validator";

export class EnvironmentVariables {
  @IsIn(["development", "test", "production"])
  NODE_ENV!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  API_PORT!: number;

  @Matches(/^https?:\/\/[^/\s]+$/, {
    message: "WEB_ORIGIN must be an origin without a trailing slash or path",
  })
  WEB_ORIGIN!: string;

  @Matches(/^postgres(ql)?:\/\/\S+$/, {
    message: "DATABASE_URL must be a PostgreSQL connection string",
  })
  DATABASE_URL!: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated);
  if (errors.length > 0) {
    const messages = errors.map((error) => Object.values(error.constraints ?? {}).join(", "));
    throw new Error(`Invalid environment: ${messages.join("; ")}`);
  }
  return validated;
}

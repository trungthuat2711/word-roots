import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { EnvironmentVariables } from "./config/env.validation";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

  const isProduction = config.get("NODE_ENV", { infer: true }) === "production";
  const webOrigin = config.get("WEB_ORIGIN", { infer: true });
  const port = config.get("API_PORT", { infer: true });

  if (isProduction) {
    app.set("trust proxy", 1);
  }

  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));
  app.useBodyParser("json", { limit: "100kb" });
  app.useBodyParser("urlencoded", { limit: "100kb", extended: true });

  app.enableCors({
    origin: webOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  });

  app.setGlobalPrefix("api");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (!isProduction) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle("Word Roots API").setVersion("0.0.0").build(),
    );
    SwaggerModule.setup("docs", app, document);
  }

  app.enableShutdownHooks();
  await app.listen(port);
}

void bootstrap();

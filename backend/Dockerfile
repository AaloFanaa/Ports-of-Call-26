# Build stage
FROM eclipse-temurin:21-jdk as builder

WORKDIR /build

COPY build.gradle settings.gradle ./
COPY gradle/ ./gradle/
COPY gradlew ./
COPY src/ ./src/

RUN chmod +x ./gradlew && ./gradlew clean bootJar -x test

# Runtime stage
FROM eclipse-temurin:21-jre as runtime

WORKDIR /app
COPY --from=builder /build/build/libs/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

# HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
#   CMD java -cp app.jar org.springframework.boot.loader.JarLauncher org.springframework.boot.actuate.health.HealthEndpoint

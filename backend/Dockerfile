FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /workspace

COPY pom.xml ./
RUN mvn -q -DskipTests dependency:go-offline

COPY src ./src
RUN mvn -q -DskipTests clean package

FROM eclipse-temurin:17-jre-jammy AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl tzdata \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system spring \
    && useradd --system --gid spring --create-home --home-dir /home/spring spring \
    && mkdir -p /app/uploads /app/models /app/credentials \
    && chown -R spring:spring /app /home/spring

COPY --from=build /workspace/target/*.jar /app/app.jar
COPY --from=build /workspace/src/main/resources/models /app/models
COPY --from=build /workspace/src/main/resources/credentials /app/credentials

USER spring

EXPOSE 8080

ENV TZ=UTC

ENTRYPOINT ["java", "-Duser.timezone=UTC", "-jar", "/app/app.jar"]
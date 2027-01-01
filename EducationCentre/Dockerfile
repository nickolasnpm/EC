# syntax=docker/dockerfile:1
# One image for both backend processes. It starts the API by default.
# To start Workers instead: working directory /app/workers, command EducationCentre.Workers.dll.

FROM mcr.microsoft.com/dotnet/sdk:10.0.405-alpine3.24 AS build
WORKDIR /source
COPY . .
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet publish src/Host/EducationCentre.Api/EducationCentre.Api.csproj \
      --configuration Release --output /app/api /p:UseAppHost=false && \
    dotnet publish src/Host/EducationCentre.Workers/EducationCentre.Workers.csproj \
      --configuration Release --output /app/workers /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0.16-alpine3.24
COPY --from=build /app /app
WORKDIR /app/api
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet"]
CMD ["EducationCentre.Api.dll"]

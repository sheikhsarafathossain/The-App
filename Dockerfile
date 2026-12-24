FROM node:22-alpine AS frontend-build
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /src
COPY TheApp.slnx ./
COPY backend/TheApp.Api/TheApp.Api.csproj backend/TheApp.Api/
RUN dotnet restore backend/TheApp.Api/TheApp.Api.csproj
COPY backend/TheApp.Api/ backend/TheApp.Api/
RUN dotnet publish backend/TheApp.Api/TheApp.Api.csproj -c Release -o /app/publish --no-restore
COPY --from=frontend-build /src/frontend/dist /app/publish/wwwroot

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=backend-build /app/publish ./
ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "TheApp.Api.dll"]

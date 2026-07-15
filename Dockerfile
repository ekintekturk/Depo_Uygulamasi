# --- 1. ASAMA: Derleme ---
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish Bakanlik.API/Bakanlik.API.csproj -c Release -o /app/publish

# --- 2. ASAMA: Calisma ---
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Bakanlik.API.dll"]

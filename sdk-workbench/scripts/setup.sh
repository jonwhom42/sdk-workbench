#!/bin/bash

# SDK Workbench Setup Script
# This script initializes the development environment

set -e

echo "Setting up SDK Workbench..."

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18+."
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Error: Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo "pnpm is not installed. Installing..."
    npm install -g pnpm
fi

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Copy environment file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "Creating .env.local from .env.example..."
    cp .env.example .env.local
    echo "Please update .env.local with your Anthropic API key."
fi

# Build packages
echo "Building packages..."
pnpm build:packages

echo ""
echo "Setup complete! You can now run:"
echo "  pnpm dev      - Start all apps in development mode"
echo "  pnpm dev:web  - Start just the web app"
echo ""

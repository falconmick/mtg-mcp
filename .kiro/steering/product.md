# Product Overview

## MTG Commander MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to help users build and manage Magic: The Gathering Commander decks. The server provides authenticated deck management capabilities with advanced card search through vector embeddings.

## Core Features

- **MCP Protocol Compliance**: Full implementation of the Model Context Protocol for seamless integration with MCP clients like Kiro
- **Commander Deck Building**: Create, manage, and modify MTG Commander decks with format validation
- **Authentication & Authorization**: Two-layer security with MCP protocol authentication and business-level authorization
- **Vector Card Search**: Advanced card search using CosmosDB vector embeddings for semantic matching
- **Dual Deployment**: Works locally for development and on Azure Functions for production

## Target Users

- **AI Assistant Users**: Interact with the server through MCP-enabled AI assistants for deck building guidance
- **Developers**: Use the server as a foundation for MTG-related applications and integrations
- **MTG Players**: Build and optimize Commander decks with AI assistance

## Key Value Propositions

- Seamless AI integration through standardized MCP protocol
- Intelligent card recommendations through vector search
- Secure multi-user deck management
- Format-aware deck validation and suggestions
- Cloud-native scalability with local development support
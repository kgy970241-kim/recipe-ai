# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a configuration-only directory for AI model integration. It stores OpenRouter API credentials and model identifiers used by projects in the parent `vibe-coding` workspace. There is no application source code here.

## Key Files

- `.env` — OpenRouter API key (`OPENROUTER_API_KEY`)
- `model.txt` — Two model IDs used via OpenRouter:
  - `google/gemma-3-4b-it:free` (text generation)
  - `nvidia/llama-nemotron-embed-vl-1b-v2:free` (embeddings/vision)

## API Integration

This project integrates with [OpenRouter](https://openrouter.ai), a unified proxy for multiple LLM providers. API calls use the OpenRouter base URL with the key from `.env`.

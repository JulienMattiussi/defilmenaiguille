.PHONY: help install start build preview pool lint knip format format-check typecheck test test-watch test-coverage fix check clean

default: help

help: ## Display available commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk -F ':.*?## ' '{printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Installation & build

install: ## Install all dependencies
	npm install

start: ## Start in development (http://localhost:1555)
	npm run dev

build: ## Build for production (dist/)
	npm run build

preview: build ## Preview the production build (http://localhost:1555)
	npm run preview

pool: ## Regenerate public/pool.json (Wikidata + TMDB + Wikipedia pageviews; needs TMDB_READ_TOKEN)
	npm run pool

# Code quality

lint: ## ESLint
	npm run lint

knip: ## Find unused files, exports and dependencies
	npm run knip

format: ## Format with Prettier
	npm run format

format-check: ## Check formatting with Prettier
	npm run format:check

typecheck: ## TypeScript type check
	npm run typecheck

fix: format lint ## Format and lint

check: build lint typecheck knip format-check test ## Run every check
	@echo "All checks passed!"

# Tests

test: ## Unit tests
	npm test

test-watch: ## Tests in watch mode
	npm run test:watch

test-coverage: ## Tests with coverage of src/lib and scripts/lib
	npm run test:coverage

clean: ## Remove build outputs, coverage and dependencies
	rm -rf dist coverage node_modules

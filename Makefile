# Recipes run at the repository root, reading .nvmrc for the pinned Node version.
NVM := if [ -s "$${NVM_DIR:-$$HOME/.nvm}/nvm.sh" ]; then . "$${NVM_DIR:-$$HOME/.nvm}/nvm.sh" && nvm use >/dev/null; fi
NODE := $(NVM) && { [ "$$(node -v 2>/dev/null)" = "v$$(cat .nvmrc)" ] || { echo "linear-runtime needs Node $$(cat .nvmrc) (.nvmrc); current is $$(node -v 2>/dev/null || echo missing)" >&2; exit 1; }; }

.DEFAULT_GOAL := help
.PHONY: help install arch typecheck test build verify-package check

help:
	@echo "make install | arch | typecheck | test | build | verify-package | check"

install:
	@$(NODE) && npm ci

arch:
	@$(NODE) && npm run arch

typecheck:
	@$(NODE) && npm run typecheck

test:
	@$(NODE) && npm test

build:
	@$(NODE) && npm run build

verify-package:
	@$(NODE) && npm run verify:package

check:
	@$(NODE) && npm run check

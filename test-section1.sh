#!/bin/bash
set -e

RES=$(curl -s -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" -d '{"email": "testsender3@example.com", "password": "Password1!"}')
TOKEN=$(echo $RES | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

QUOTE_RES=$(curl -s -X POST http://localhost:3000/api/v1/rates/quote \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sourceCurrency": "USD", "targetCurrency": "EUR"}')
echo "Quote ID: $QUOTE_RES"

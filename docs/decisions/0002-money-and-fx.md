# ADR 0002: Money and Foreign Exchange

- Status: Accepted
- Date: 2026-12-21

## Decisions
- Base currency is USD.
- Support multiple transaction currencies.
- Exchange rates are entered manually; no automatic FX provider is required.
- Normalize rate direction as: 1 unit of transaction currency = X USD.
- Store the rate and USD conversion snapshot on each relevant business document or financial transaction.
- Editing the current rate must never change historical document values.
- Do not use binary floating-point for monetary arithmetic.
- Store currency amounts as integer minor units where currency precision is known, or as validated decimal strings at boundaries. Use a decimal-safe arithmetic implementation for calculations.
- Store rate precision separately from display precision and define explicit rounding rules per calculation.

## Required snapshot fields (conceptual)
- transaction currency code
- transaction amount
- USD base amount
- rate value used
- rate direction/version or source record identifier
- rounding policy identifier where material
- snapshot timestamp

## Confirmation and correction
Confirmed documents must not be silently edited. Use revision, cancellation, or reversal records while preserving the original snapshot and audit history.

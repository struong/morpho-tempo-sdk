# morpho-tempo-sdk

Minimal example of reading a Morpho **VaultV2** on **Tempo Mainnet** (chainId `4217`)
using the [`@morpho-org/morpho-sdk`](https://www.npmjs.com/package/@morpho-org/morpho-sdk)
TypeScript SDK + [viem](https://viem.sh).

The example reads the **Sentora pathUSD** vault deployed at
[`0x9a044AE05E5e6290DcF56afd69548565e957a626`](https://explore.tempo.xyz/address/0x9a044AE05E5e6290DcF56afd69548565e957a626).

## Run

```sh
bun install
bun run index.ts
```

## Output

```
Reading Morpho VaultV2 0x9a044AE05E5e6290DcF56afd69548565e957a626 on Tempo (4217)...

Vault: {
  address: "0x9a044AE05E5e6290DcF56afd69548565e957a626",
  asset: "0x20C0000000000000000000000000000000000000",
  totalAssets: "2000014",
  totalSupply: "1001000001000000000",
  toAssets_1share: "1998014",
}

totalAssets (formatted, 6 dec): 2.000014 pathUSD
```

## How it works

1. Build a viem `PublicClient` for Tempo using the built-in `tempo` chain
   from `viem/chains`.
2. Wrap it in a `MorphoClient` from `@morpho-org/morpho-sdk`.
3. Get a `VaultV2` handle via `morpho.vaultV2(address, chainId)`.
4. Call `vault.getData()` to fetch on-chain accrual data — returns an
   `AccrualVaultV2` with `.totalAssets`, `.totalSupply`, `.underlying`,
   `.toAssets(shares)`, `.toShares(assets)`, and more.

Tempo (4217) is registered out of the box in `@morpho-org/blue-sdk` as
`ChainId.TempoMainnet`, so the SDK knows the deployed Morpho/Bundler
addresses for the chain.

## Other ways to read Morpho data on Tempo

- **GraphQL API** — `https://api.morpho.org/graphql`, e.g.

  ```graphql
  query {
    vaultV2ByAddress(
      address: "0x9a044AE05E5e6290DcF56afd69548565e957a626"
      chainId: 4217
    ) {
      address symbol name listed
      asset { address symbol decimals }
      totalAssets totalAssetsUsd sharePrice avgNetApy
    }
  }
  ```

- **Onchain** — it's a standard ERC-4626 vault, so any
  `convertToAssets` / `convertToShares` / `totalAssets` call works directly.

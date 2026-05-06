/**
 * Read the Sentora pathUSD vault on Tempo using the LOWER-LEVEL Morpho packages
 * (`@morpho-org/blue-sdk` + `@morpho-org/blue-sdk-viem`).
 *
 * This mirrors the approach Privy uses (see ~/privy/privy/apps/privy/lib/yield/):
 * no `MorphoClient` wrapper, just raw entity fetchers + ABIs.
 */
import { ChainId, getChainAddresses } from "@morpho-org/blue-sdk";
import {
  fetchAccrualVaultV2,
  vaultV2Abi,
} from "@morpho-org/blue-sdk-viem";
import { createPublicClient, http, formatUnits } from "viem";
import { tempo } from "viem/chains";

const SENTORA_PATHUSD_VAULT = "0x9a044AE05E5e6290DcF56afd69548565e957a626";

const client = createPublicClient({ chain: tempo, transport: http() });

// --- (a) Chain registry, Privy-style -----------------------------------------
// Privy maps CAIP-2 -> ChainId and calls getChainAddresses(). We do the same.
console.log("(a) Morpho-deployed addresses on Tempo (ChainId.TempoMainnet):");
const morphoAddrs = getChainAddresses(ChainId.TempoMainnet);
console.log({
  morpho: morphoAddrs.morpho,
  vaultV2Factory: morphoAddrs.vaultV2Factory,
  bundler3: morphoAddrs.bundler3,
  morphoMarketV1AdapterV2Factory: morphoAddrs.morphoMarketV1AdapterV2Factory,
  registryList: morphoAddrs.registryList,
});

// --- (b) High-level vault read via blue-sdk-viem ------------------------------
// Same fetcher that morpho-sdk's vault.getData() calls under the hood.
console.log(`\n(b) fetchAccrualVaultV2(${SENTORA_PATHUSD_VAULT}):`);
const accrualVault = await fetchAccrualVaultV2(SENTORA_PATHUSD_VAULT, client);
console.log({
  address: accrualVault.address,
  asset: accrualVault.underlying,
  totalAssets: accrualVault.totalAssets.toString(),
  totalSupply: accrualVault.totalSupply.toString(),
  toAssets_1share: accrualVault.toAssets(10n ** 18n).toString(),
});

// --- (c) Raw ABI read, Privy-style -------------------------------------------
// Use vaultV2Abi from blue-sdk-viem with viem's readContract directly.
console.log(`\n(c) Raw viem readContract using vaultV2Abi:`);
const [rawAsset, rawTotalAssets, rawTotalSupply, rawName, rawSymbol] =
  await Promise.all([
    client.readContract({
      address: SENTORA_PATHUSD_VAULT,
      abi: vaultV2Abi,
      functionName: "asset",
    }),
    client.readContract({
      address: SENTORA_PATHUSD_VAULT,
      abi: vaultV2Abi,
      functionName: "totalAssets",
    }),
    client.readContract({
      address: SENTORA_PATHUSD_VAULT,
      abi: vaultV2Abi,
      functionName: "totalSupply",
    }),
    client.readContract({
      address: SENTORA_PATHUSD_VAULT,
      abi: vaultV2Abi,
      functionName: "name",
    }),
    client.readContract({
      address: SENTORA_PATHUSD_VAULT,
      abi: vaultV2Abi,
      functionName: "symbol",
    }),
  ]);

console.log({
  name: rawName,
  symbol: rawSymbol,
  asset: rawAsset,
  totalAssets: rawTotalAssets.toString(),
  totalSupply: rawTotalSupply.toString(),
  totalAssetsFormatted: `${formatUnits(rawTotalAssets, 6)} pathUSD`,
});

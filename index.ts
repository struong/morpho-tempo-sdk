import { MorphoClient } from "@morpho-org/morpho-sdk";
import { createPublicClient, http, formatUnits } from "viem";
import { tempo } from "viem/chains";

const SENTORA_PATHUSD_VAULT = "0x9a044AE05E5e6290DcF56afd69548565e957a626";

const client = createPublicClient({ chain: tempo, transport: http() });
const morpho = new MorphoClient(client);

const vault = morpho.vaultV2(SENTORA_PATHUSD_VAULT, tempo.id);

console.log(`Reading Morpho VaultV2 ${SENTORA_PATHUSD_VAULT} on Tempo (${tempo.id})...\n`);

const data = await vault.getData();

console.log("Vault:", {
  address: data.address,
  asset: data.underlying,
  totalAssets: data.totalAssets.toString(),
  totalSupply: data.totalSupply.toString(),
  // sharePrice via accrual helpers (1 share -> assets)
  toAssets_1share: data.toAssets(10n ** 18n).toString(),
});

// If the vault asset has 6 decimals (pathUSD), pretty-print:
console.log(
  `\ntotalAssets (formatted, 6 dec): ${formatUnits(data.totalAssets, 6)} pathUSD`,
);

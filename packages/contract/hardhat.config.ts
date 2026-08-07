import "dotenv/config";  // 这行必须在最前面

import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable, defineConfig } from "hardhat/config";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.24",
      },
      production: {
        version: "0.8.24",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      type: "http"
    },
    // localhost: {
    //   url: "ws://127.0.0.1:8545",
    //   type: "ws"
    // },  
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    // 还可以配置gas上限等参数，具体看文档
    sepolia: {
      type: "http",
      chainType: "l1",
      url: "https://1rpc.io/sepolia",
      // url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
      chainId: 11155111,
    },
    // OP Sepolia 公开测试网配置。没有用这个，首先没有这个网的测试币（不好搞到），其次 url 不确认是否正确
    opSepolia: {
      type: "http",
      url: "https://optimism-sepolia.api.onfinality.io/public",
      // url: "https://sepolia.optimism.io", // 好像不通
      chainType: "op",
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
      chainId: 11155422,
    },
    arbitrumOne: {
      type: "http",
      url: "https://arb-mainnet.g.alchemy.com/v2/M7nnjuaMabh1Y2-OTtPoj", // 来自 Alchemy 的 Arbitrum One 主网 RPC URL，替换为你自己的 Alchemy 项目 URL
      // url: "https://arb1.arbitrum.io/rpc",
      chainType: "l1",  // Arbitrum One 是一个 L1 链，虽然它是一个 Layer 2 解决方案，但在 Hardhat 中我们把它当作一个普通的 L1 链来处理
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],  // 这里可以使用同一个私钥，前提是这个私钥在 Arbitrum One 上有余额
      chainId: 42161,
    }
  },
  // 验证配置，使用 Etherscan API 进行合约验证；测试网和正式网都可以使用 Etherscan API 进行验证，只要在 .env 文件中配置好 ETHERSCAN_API_KEY 即可
  verify: {
    etherscan: {
      apiKey: configVariable("ETHERSCAN_API_KEY")
    }
  }

});


// // sepolia测试网信息
// export const PROJECT_ID = "f70c5095d84b336b24fa72fab4313453"
// export const testnetConfigs = {
//   sepolia: {
//     chainId: '11155111', // 11155111
//     name: 'Sepolia',
//     // rpcUrl: 'https://sepolia.infura.io/v3/'+PROJECT_ID,
//     rpcUrl: "https://1rpc.io/sepolia",
//     explorer: 'https://sepolia.etherscan.io',
//     iconUrl: "https://app.hyperliquid-testnet.xyz/coins/ETH.svg",
//   },

// };
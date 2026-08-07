import { ethers } from 'ethers';

interface LogsData {
    address: string;
    fromBlock: number;
    toBlock: number;
    topics?: string[];
}

interface wsProviderData {
    address: string;
    topics?: string[];
}

export const parseLog = ({iface, log, eventName}: {
    iface: ethers.Interface,
    log: ethers.Log,
    eventName: string
}) => {
    const parsedLog = iface.parseLog(log);
    if (parsedLog && parsedLog.name === eventName) {
        const args = parsedLog.args;
        return args;
    }
    return null;
}

export const getLogs = async ({iface, provider, data, eventName}: {
    iface: ethers.Interface,
    provider: ethers.JsonRpcProvider,
    data: LogsData,
    eventName: string,
}) => {
    const logs = await provider.getLogs(data);
    const { chainId } = await provider.getNetwork()
    let res = [] as Array<any>
    
    for (let i = 0; i < logs.length; i++) {
        const block = await logs[i].getBlock()
        const timestamp = block.timestamp
        const {blockNumber, transactionHash} = logs[i]
        const logArr = parseLog({iface, log: logs[i], eventName})
        const lArr = logArr?.length ? [...logArr, chainId, blockNumber, timestamp, transactionHash] : null 
        res.push(lArr)
    }
    return res
}   

export const listenerUtil = ({wsProvider, data, iface, eventName, callback}: {
    wsProvider: ethers.WebSocketProvider,
    data: wsProviderData,
    iface: ethers.Interface,
    eventName: string,
    callback: (args: any) => void
}) => {
    wsProvider.on(data, async log => {
        const block_number = log.blockNumber
        const tx_hash = log.transactionHash
        const block = await log.getBlock()
        const block_timestamp = block.timestamp
        const {chainId} = await wsProvider.getNetwork()
        const parsedLog = parseLog({iface, log, eventName});

        if (parsedLog) {
            const logs = parsedLog.concat([chainId, block_number, block_timestamp, tx_hash])
            callback(logs);
        }
    })
}


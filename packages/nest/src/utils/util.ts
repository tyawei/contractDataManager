import * as bcrypt from 'bcrypt'

// 校验 Deposited 事件链上logs和数据库logs的差异
export const diffDepositedChainAndHistoryData = (chainList: any[], historyList: any[]) => {
    const chainMap = new Map()
    const historyMap = new Map() 
    // 数据库中遗漏的
    const missHistoryList = [] as any[]
    // 数据库中多余的脏数据
    const extraHistoryList = [] as any[]
    // 数据库中和链上不一致
    const missMatchList = [] as any[]

    chainList.forEach(c => { chainMap.set(c.tx_hash, c) })
    historyList.forEach(h => { historyMap.set(h.tx_hash, h) })

    // 脏数据
    for (const [key, itm] of historyMap) {
        if (!chainMap.get(key)) {
            extraHistoryList.push(itm)
        }
    }

    // 数据库遗漏和数据不一致
    for (const [key, itm] of chainMap) {
        if (!historyMap.get(key)) {
            missHistoryList.push(itm)
            break;
        }
        // 如果该笔交易存在，但是核心数据不一致（chain_id, contract_address, user_address, token_address, amount）
        const hItm = historyMap.get(key)
        if (
            hItm.chain_id !== itm.chain_id ||
            hItm.contract_address !== itm.contract_address ||
            hItm.user_address !== itm.user_address ||
            hItm.token_address !== itm.token_address ||
            hItm.amount !== itm.amount
        ) {
            missMatchList.push({
                tx_hash: key, historyItem: hItm, chainItem: itm
            })
        }
    }

    return {
        missHistoryList, 
        extraHistoryList,
        missMatchList
    }
}

export const passwordHandler = {

    enBcrypt: async (password: string) => {
        // 盐成本，生产通常建议 12
        const SALTS = 12

        const saltStr = await bcrypt.genSalt(SALTS)
        
        const pwdWithSalt = await bcrypt.hash(password, saltStr)

        return pwdWithSalt
    },

    comparePwd: async (compareStr: string, bcryptedPwd: string) => {
        return await bcrypt.compare(compareStr, bcryptedPwd)
    }
}
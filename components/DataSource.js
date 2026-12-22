import Config from './Config.js'
import { readLocalData as encoreReadData, readLocalDetail as encoreReadDetail, saveLocalDetail as encoreSaveDetail } from '../apps/EncoreSync.js'
import * as Nanoka from './NanokaSource.js'


const ENCORE_API = 'https://api-v2.encore.moe/api/zh-Hans'
const ENCORE_LISTS = {
    character: { path: 'character', key: 'roleList' },
    weapon: { path: 'weapon', key: 'weapons' },
    echo: { path: 'echo', key: 'Echo' },
    monster: { path: 'monster', key: 'monsterList' },
    namecard: { path: 'namecard', key: 'namecardList' },
    title: { path: 'title', key: 'titleList' }
}
const ENCORE_LIST_TTL = 10 * 60
const ENCORE_FETCH_TIMEOUT = 6000
const encoreListCache = new Map()

async function requestEncoreList(name, endpoint) {
    const cacheKey = `Yunzai:waves:encoreList:${name}`
    try {
        const cached = await redis.get(cacheKey)
        if (cached) {
            const data = JSON.parse(cached)
            if (Array.isArray(data) && data.length > 0) return data
        }
    } catch {}

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), ENCORE_FETCH_TIMEOUT)
    try {
        const res = await fetch(`${ENCORE_API}/${endpoint.path}`, {
            headers: { 'User-Agent': 'Mozilla/5.0', 'Origin': 'https://encore.moe', 'Referer': 'https://encore.moe/' },
            signal: controller.signal
        })
        if (!res.ok) return null
        const raw = await res.json()
        const data = raw?.[endpoint.key]
        if (!Array.isArray(data) || data.length === 0) return null
        try { await redis.set(cacheKey, JSON.stringify(data), { EX: ENCORE_LIST_TTL }) } catch {}
        return data
    } catch (e) {
        console.error(`[DataSource] 获取 ${name} 列表失败:`, e.message)
        return null
    } finally {
        clearTimeout(timer)
    }
}

async function fetchEncoreList(name) {
    const endpoint = ENCORE_LISTS[name]
    if (!endpoint) return null

    const hit = encoreListCache.get(name)
    if (hit && hit.expire > Date.now()) return hit.data

    const data = await requestEncoreList(name, endpoint)
    // 请求失败时短暂记住失败状态，避免每次都等待超时
    encoreListCache.set(name, {
        data,
        expire: Date.now() + (data ? ENCORE_LIST_TTL * 1000 : 60 * 1000)
    })
    return data
}


export function isNanoka() {
    const cfg = Config.getConfig() || {}
    return String(cfg.data_source || 'encore').toLowerCase() === 'nanoka'
}

export function dataHint() {
    return isNanoka() ? '~下载nanoka资源' : '~下载encore资源'
}

export async function ensureManifest() {
    if (isNanoka()) await Nanoka.refreshManifest()
}

export function readLocalData(name) {
    if (isNanoka() && Nanoka.ALL.includes(name)) {
        const data = Nanoka.readList(name)
        if (data) return data
    }
    return encoreReadData(name)
}

export function readLocalDetail(type, id) {
    if (isNanoka() && Nanoka.ALL.includes(type)) {
        const data = Nanoka.readDetail(type, id)
        if (data) return data
    }
    return encoreReadDetail(type, id)
}

export async function ensureList(name) {
    if (isNanoka() && Nanoka.ALL.includes(name)) {
        const data = await Nanoka.ensureList(name)
        if (data) return data
    }
    // 本地已下载资源优先；未下载时直接向 encore 接口请求列表，保证仍可直接查询
    const local = encoreReadData(name)
    if (Array.isArray(local) && local.length > 0) return local
    const remote = await fetchEncoreList(name)
    if (remote) return remote
    return local
}

export function saveLocalDetail(type, id, data) {
    return encoreSaveDetail(type, id, data)
}

export function resolveIcon(input, type = 'character') {
    return isNanoka() ? Nanoka.resolveIcon(input, type) : input
}

export async function fetchDetail(type, id) {
    if (!isNanoka() || !Nanoka.ALL.includes(type)) return null
    return Nanoka.fetchDetail(type, id)
}
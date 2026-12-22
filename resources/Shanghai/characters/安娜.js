import { calcSingleDamage } from '../../../utils/damage/formula.js';
import { getPercentAttr, normalizeRoleDetailData } from '../../../utils/damage/parser.js';
import { mergeBuff } from '../../../utils/damage/buff.js';

function getSkillLevel(roleDetailData, typeName) {
  const data = normalizeRoleDetailData(roleDetailData);
  const skillList = data?.skillList || [];
  const target = skillList.find(s => s?.skill?.type === typeName);
  return target?.level || 10;
}

function getChainUnlockedCount(roleDetailData) {
  const data = normalizeRoleDetailData(roleDetailData);
  const chainList = data?.chainList || [];
  return chainList.filter(c => c?.unlocked).length;
}

// 与插件现有角色模块口径一致：面板攻击已包含装备提供的数值，
// 动态百分比加成直接作用于面板总值。
function getFinalAttack(panel, buff = {}) {
  const attack = Number(panel?.attack || 0);
  return attack * (1 + Number(buff?.attackPercent || 0)) + Number(buff?.flatAttack || 0);
}

function getPanelDamageBonus(attrMap, skillType) {
  const elementKeys = ['冷凝伤害加成', '热熔伤害加成', '导电伤害加成', '气动伤害加成', '衍射伤害加成', '湮灭伤害加成'];
  let total = elementKeys.reduce((sum, key) => sum + getPercentAttr(attrMap, key), 0);
  if (skillType === 'liberation') total += getPercentAttr(attrMap, '共鸣解放伤害加成');
  if (skillType === 'skill') total += getPercentAttr(attrMap, '共鸣技能伤害加成');
  if (skillType === 'intro') total += getPercentAttr(attrMap, '变奏技能伤害加成');
  if (skillType === 'normal') total += getPercentAttr(attrMap, '普攻伤害加成');
  if (skillType === 'heavy') total += getPercentAttr(attrMap, '重击伤害加成');
  return total;
}

// =============================================================
// 安娜（4.0）
// 数据来源：库街区 Wiki itemId=1575577675013586944（最后更新 2026-12-22）
// 90 级基础属性：生命 12237 / 攻击 375 / 防御 1197
// 属性：热熔　武器：音感仪
//
// 说明：
//   · 技能倍率已录入 1~10 级全档（wiki 技能表各页签）。
//   · 默认假设：嗜血满 100 层、已处于赤月魅影形态、已触发固有「生花」普攻加成。
//   · 队伍向增益（延奏「血月哀歌」全伤害加深、浴血增伤、C2 谐度破坏增幅）
//     不计入安娜自身伤害。
// =============================================================
const WIKI_DETAIL = {
  id: '1575577675013586944',
  name: '安娜',
  orgFullName: '角色组 > 共鸣者',
  lastUpdateTime: '2026-12-22',
  currentVersion: '4.0'
};

const levelMap = (...values) => values.reduce((map, value, index) => {
  map[index + 1] = value;
  return map;
}, {});

const ANNA_SKILLS = {
  // 共鸣解放
  liberation: {
    name: '共鸣解放·吻以月色',
    type: 'liberation',
    levelFrom: '共鸣解放',
    levelMap: levelMap(4.8, 5.1936, 5.5872, 6.1383, 6.5319, 6.9845, 7.6143, 8.244, 8.8738, 9.5429)
  },
  // 共鸣技能
  roseSkill: {
    name: '共鸣技能·妄欲如玫',
    type: 'skill',
    levelFrom: '共鸣技能',
    levelMap: levelMap(0.5855, 0.6335, 0.6815, 0.7487, 0.7967, 0.8519, 0.9287, 1.0055, 1.0822, 1.1639)
  },
  burnBody: {
    name: '共鸣技能·繁欲烬身',
    type: 'skill',
    levelFrom: '共鸣技能',
    levelMap: levelMap(1.0805, 1.1687, 1.2575, 1.3817, 1.4698, 1.572, 1.7135, 1.855, 1.9972, 2.1475)
  },
  prison: {
    name: '共鸣技能·妄欲·荆牢',
    type: 'skill',
    levelFrom: '共鸣技能',
    levelMap: levelMap(0.5487, 0.5937, 0.6387, 0.7016, 0.7466, 0.798, 0.87, 0.942, 1.0139, 1.0904)
  },
  // 视为普攻伤害
  moonEclipse: {
    name: '共鸣技能·妄欲·月蚀',
    type: 'normal',
    levelFrom: '共鸣技能',
    levelMap: levelMap(6.4, 6.9253, 7.4498, 8.185, 8.7095, 9.3132, 10.153, 10.992, 11.8319, 12.724)
  },
  eternalNight: {
    name: '共鸣技能·妄欲·永夜',
    type: 'normal',
    levelFrom: '共鸣技能',
    levelMap: levelMap(1.6, 1.7316, 1.8631, 2.0469, 2.1776, 2.3289, 2.5389, 2.748, 2.958, 3.1814)
  },
  // 共鸣回路响应伤害（无对应类型面板加成，仅吃属性增伤）
  zhenResponse: {
    name: '共鸣回路·震谐响应·裁妄作蕊',
    type: 'resonance',
    levelFrom: '共鸣回路',
    levelMap: levelMap(11.3623, 12.2941, 13.2258, 14.5302, 15.4619, 16.5333, 18.0241, 19.5148, 21.0055, 22.5894)
  },
  hengResponse: {
    name: '共鸣回路·恒谐响应·裁妄作蕊',
    type: 'resonance',
    levelFrom: '共鸣回路',
    ignoreDefense: true,
    levelMap: levelMap(1.0, 1.082, 1.164, 1.2788, 1.3608, 1.4551, 1.5863, 1.7175, 1.8487, 1.9881)
  },
  // 变奏技能
  intro: {
    name: '变奏技能·荆玫血刑',
    type: 'intro',
    levelFrom: '变奏技能',
    levelMap: levelMap(0.6729, 0.7279, 0.7833, 0.8605, 0.9155, 0.9791, 1.0673, 1.1555, 1.2437, 1.3373)
  },
  // 常态攻击·黯月轮舞（各段）
  dance1: { name: '普攻·黯月轮舞第一段', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.297, 0.3214, 0.3458, 0.3799, 0.4042, 0.4322, 0.4712, 0.5101, 0.5491, 0.5905) },
  dance2: { name: '普攻·黯月轮舞第二段', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.651, 0.7046, 0.758, 0.8326, 0.886, 0.9474, 1.033, 1.1184, 1.2038, 1.2944) },
  dance3: { name: '普攻·黯月轮舞第三段', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.552, 0.5976, 0.6428, 0.706, 0.7515, 0.8036, 0.8758, 0.9485, 1.0207, 1.0977) },
  dance4: { name: '普攻·黯月轮舞第四段', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.6033, 0.6528, 0.7022, 0.7714, 0.8208, 0.8778, 0.9568, 1.0358, 1.1152, 1.1992) },
  danceOpen: { name: '普攻·黯月轮舞·开幕', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.6579, 0.7116, 0.7659, 0.8412, 0.895, 0.9574, 1.0433, 1.1296, 1.216, 1.3077) },
  danceFinal: { name: '普攻·黯月轮舞·终幕', type: 'normal', levelFrom: '常态攻击', dance: true, levelMap: levelMap(0.7496, 0.811, 0.8724, 0.9584, 1.02, 1.0906, 1.189, 1.2873, 1.3856, 1.49) },
  // 常态攻击·荆玫序曲（初始形态）
  prelude1: { name: '普攻·荆玫序曲第一段', type: 'normal', levelFrom: '常态攻击', levelMap: levelMap(0.1926, 0.2084, 0.2242, 0.2463, 0.2621, 0.2803, 0.3056, 0.3308, 0.3561, 0.383) },
  prelude2: { name: '普攻·荆玫序曲第二段', type: 'normal', levelFrom: '常态攻击', levelMap: levelMap(0.5953, 0.6443, 0.693, 0.7613, 0.81, 0.8663, 0.9443, 1.0224, 1.1006, 1.1834) },
  prelude3: { name: '普攻·荆玫序曲第三段', type: 'normal', levelFrom: '常态攻击', levelMap: levelMap(1.8, 1.948, 2.096, 2.302, 2.45, 2.62, 2.856, 3.092, 3.328, 3.58) },
  preludeBloom: { name: '普攻·荆玫序曲·怒放', type: 'normal', levelFrom: '常态攻击', levelMap: levelMap(0.7329, 0.7929, 0.853, 0.937, 0.9971, 1.0663, 1.1623, 1.2584, 1.3545, 1.4568) }
};

function getRoleSelfBuff({ skill, chainCount, options }) {
  const buff = {
    attackPercent: 0, damageBonus: 0, critDamage: 0, multiplierBonus: 0,
    source: '安娜·自身'
  };

  // C4「艳阳外，阴影中」：攻击提升 20%。
  if (chainCount >= 4) buff.attackPercent += 0.20;

  // C1「猩红裁断」：普攻·黯月轮舞伤害倍率提升 100%。
  if (chainCount >= 1 && skill.dance) buff.multiplierBonus += 1.00;

  // C3「满月加冕」：妄欲·月蚀 / 妄欲·永夜 伤害倍率提升 80%。
  if (chainCount >= 3 && (skill.name === '共鸣技能·妄欲·月蚀' || skill.name === '共鸣技能·妄欲·永夜')) {
    buff.multiplierBonus += 0.80;
  }

  // C5「有瑕的正义」：共鸣解放·吻以月色 伤害倍率提升 50%。
  if (chainCount >= 5 && skill.name === '共鸣解放·吻以月色') buff.multiplierBonus += 0.50;

  // 固有「生花」：施放共鸣解放后 8 秒内普攻伤害加成提升 40%。
  if (skill.type === 'normal' && (options?.annaTalentNormalBonus ?? true)) buff.damageBonus += 0.40;

  // 嗜血：施放妄欲·月蚀时消耗至多 100 层，每层使该技能伤害加成提升 2%。
  if (skill.name === '共鸣技能·妄欲·月蚀') {
    const stacks = Math.max(0, Math.min(100, Number(options?.annaBloodthirst ?? 100)));
    buff.damageBonus += stacks * 0.02;
  }

  // C6「永夜狂欢」：强化期间黯月轮舞 / 妄欲·月蚀 暴击伤害提升 300%。
  if (chainCount >= 6 && (options?.annaC6CritDamage ?? true)
    && (skill.dance || skill.name === '共鸣技能·妄欲·月蚀')) {
    buff.critDamage += 3.00;
  }

  return buff;
}

function applyModules({ roleDetailData, panel, equipment, enemy, modules, options, skillType, skillName }) {
  const weaponBuff = modules.weapon?.apply
    ? modules.weapon.apply({ roleDetailData, panel, equipment, enemy, skillType, skillName, options })
    : {};
  const phantomBuff = modules.phantom?.apply
    ? modules.phantom.apply({ roleDetailData, panel, equipment, enemy, skillType, skillName, options })
    : {};
  const groupBuff = modules.group?.apply
    ? modules.group.apply({ roleDetailData, panel, equipment, enemy, skillType, skillName, options })
    : {};
  return { mergedBuff: mergeBuff(weaponBuff, phantomBuff, groupBuff) };
}

function calcOneDamage({ roleDetailData, panel, equipment, enemy, modules, options, skillKey }) {
  const skill = ANNA_SKILLS[skillKey];
  const level = getSkillLevel(roleDetailData, skill.levelFrom);
  const chainCount = getChainUnlockedCount(roleDetailData);
  const { mergedBuff } = applyModules({
    roleDetailData, panel, equipment, enemy, modules, options,
    skillType: skill.type, skillName: skill.name
  });
  const roleBuff = getRoleSelfBuff({ skill, chainCount, options });

  const damageBonus = getPanelDamageBonus(panel.attrMap || {}, skill.type)
    + Number(mergedBuff.damageBonus || 0)
    + roleBuff.damageBonus;

  const critRate = panel.critRate + Number(mergedBuff.critRate || 0);
  const critDamage = panel.critDamage + Number(mergedBuff.critDamage || 0) + roleBuff.critDamage;

  const finalAttack = getFinalAttack(panel, {
    attackPercent: Number(mergedBuff.attackPercent || 0) + roleBuff.attackPercent,
    flatAttack: mergedBuff.flatAttack
  });

  return {
    name: skill.name,
    ...calcSingleDamage({
      attack: finalAttack,
      skillMultiplier: skill.levelMap[level] || skill.levelMap[10],
      multiplierBonus: Number(mergedBuff.multiplierBonus || 0) + roleBuff.multiplierBonus,
      damageBonus,
      deepen: Number(mergedBuff.deepen || 0),
      critRate,
      critDamage,
      attackerLevel: panel.level || 90,
      enemyLevel: enemy?.level || 90,
      resistance: enemy?.resistance ?? 0.1,
      // 恒谐响应：无视目标防御（引擎无视防御上限 95%）
      ignoreDefense: skill.ignoreDefense
        ? 1
        : Math.max(Number(mergedBuff.ignoreDefense || 0), Number(enemy?.ignoreDefense || 0)),
      sourceDetail: mergedBuff.sources
    })
  };
}

export default {
  name: '安娜',
  wiki: WIKI_DETAIL,
  skills: ANNA_SKILLS,

  async calc({ roleDetailData, panel, equipment, enemy, modules, options }) {
    const args = { roleDetailData, panel, equipment, enemy, modules, options };
    // 只展示有效输出项；繁欲烬身、恒谐响应、荆玫血刑等数值偏低，不进展示列表。
    const items = [
      calcOneDamage({ ...args, skillKey: 'moonEclipse' }),
      calcOneDamage({ ...args, skillKey: 'zhenResponse' }),
      calcOneDamage({ ...args, skillKey: 'liberation' })
    ].filter(Boolean);

    return {
      enemyName: enemy?.name || '无妄者',
      source: '库街区 Wiki itemId=1575577675013586944（4.0）',
      items
    };
  }
};

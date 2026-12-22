const wiki = {
  "id": "1582828759345307648",
  "name": "魇欲",
  "lastUpdateTime": "2026-12-22",
  "currentVersion": "4.0",
  "effectText": "万欲生花\n谐振(1/2/3/4/5)阶\n攻击提升（12%/15%/18%/21%/24%），施放共鸣技能时使自身普攻伤害提升（12%/15%/18%/21%/24%），持续8秒。为目标添加【恒谐·偏移】或【震谐·偏移】后，使自身热熔伤害加成提升（24%/30%/36%/42%/48%），使队伍中的角色造成的伤害提升（24%/30%/36%/42%/48%），持续30秒，同名效果之间不可叠加。"
};

// 90 级：基础攻击 587，副属性 暴击 24.3%（静态面板，不重复计入）。
const EFFECT = {
  attack: { 1: 0.12, 2: 0.15, 3: 0.18, 4: 0.21, 5: 0.24 },
  normalDamage: { 1: 0.12, 2: 0.15, 3: 0.18, 4: 0.21, 5: 0.24 },
  fusionDamage: { 1: 0.24, 2: 0.30, 3: 0.36, 4: 0.42, 5: 0.48 },
  teamDamage: { 1: 0.24, 2: 0.30, 3: 0.36, 4: 0.42, 5: 0.48 }
};

function pick(map, reson) {
  return map ? Number(map[reson] ?? map[1] ?? 0) : 0;
}

export default {
  name: "魇欲",
  wiki,

  apply({ panel, options, skillType }) {
    const reson = Math.max(1, Math.min(5, Number(panel?.weaponResonLevel || 1)));
    const triggerActive = options?.yanYuEffectActive
      ?? options?.weaponEffectActive
      ?? true;
    const buff = {
      attackPercent: pick(EFFECT.attack, reson),
      damageBonus: 0,
      source: "魇欲"
    };

    if (triggerActive) {
      // 自身热熔伤害加成 + 队伍角色伤害提升（含自身），均为增伤区。
      buff.damageBonus += pick(EFFECT.fusionDamage, reson) + pick(EFFECT.teamDamage, reson);
      // 施放共鸣技能后 8 秒内普攻伤害额外提升（默认按已触发）。
      if (skillType === 'normal') {
        buff.damageBonus += pick(EFFECT.normalDamage, reson);
      }
    }
    return buff;
  }
};

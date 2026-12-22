const wiki = {
  "name": "心怀明日之誓",
  "catalogueName": "心怀明日之誓（合鸣）",
  "lastUpdateTime": "2026-12-22",
  "currentVersion": "4.0",
  "effectText": "心怀明日之誓\n\n(5件套)\n\n为队伍中角色提供治疗时，自身获得【薄暮】，持续3秒；每次扣除自身生命时，自身获得【破晓】，持续3秒。自身同时持有【薄暮】和【破晓】时，将移除【薄暮】和【破晓】，并根据自身每0.1%共鸣效率使附近队伍中角色全属性伤害提升0.01%，上限25%，持续30秒。"
};

// 备注：
//   - 2 件套为固定属性加成，已计入角色总面板，不重复叠加。
//   - 5 件套按「薄暮 + 破晓」均已触发处理（默认开启），
//     全属性伤害加成 = min(25%, 共鸣效率% × 0.1%)，作用于附近队伍角色（含自身）。
//     options.groupEffectActive = false 可关闭。
const EFFECT = {
  maxBonus: 0.25,
  perEfficiency: 0.1
};

export default {
  name: "心怀明日之誓",
  wiki,

  apply({ panel, equipment, options }) {
    const count = Number(equipment?.groupCount || 0);
    const effectActive = options?.groupEffectActive ?? true;
    const buff = {
      attackPercent: 0,
      damageBonus: 0,
      critRate: 0,
      critDamage: 0,
      source: "心怀明日之誓"
    };
    if (count >= 5 && effectActive) {
      const efficiency = Number(panel?.resonanceEfficiency || 0);
      buff.damageBonus += Math.min(EFFECT.maxBonus, efficiency * EFFECT.perEfficiency);
    }
    return buff;
  }
};

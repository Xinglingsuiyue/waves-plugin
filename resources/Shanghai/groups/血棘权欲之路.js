const wiki = {
  "name": "血棘权欲之路",
  "catalogueName": "血棘权欲之路（合鸣）",
  "lastUpdateTime": "2026-12-22",
  "currentVersion": "4.0",
  "effectText": "血棘权欲之路\n\n(5件套)\n\n角色为自身提供治疗时，获得【止战】，持续10秒；角色为敌人添加【恒谐·偏移】时，自身获得【强欲】，持续10秒。自身同时持有【止战】和【强欲】时，施放延奏技能后，将移除【止战】和【强欲】，使下一个变奏技能登场的角色攻击提升40%，持续15秒，若切换至其他角色则该效果提前结束。"
};

// 备注：
//   - 2 件套为固定属性加成，已计入角色总面板，不重复叠加。
//   - 5 件套名义上作用于「下一个变奏技能登场的角色」，此处与「轻云出月」「逆光跃彩之约」
//     保持一致，按当前角色受益口径计入攻击 +40%（默认开启）。
//     options.groupEffectActive = false 可关闭。
const EFFECT = {
  attack: 0.4
};

export default {
  name: "血棘权欲之路",
  wiki,

  apply({ equipment, options }) {
    const count = Number(equipment?.groupCount || 0);
    const effectActive = options?.groupEffectActive ?? true;
    const buff = {
      attackPercent: 0,
      damageBonus: 0,
      critRate: 0,
      critDamage: 0,
      source: "血棘权欲之路"
    };
    if (count >= 5 && effectActive) {
      buff.attackPercent += Number(EFFECT.attack || 0);
    }
    return buff;
  }
};

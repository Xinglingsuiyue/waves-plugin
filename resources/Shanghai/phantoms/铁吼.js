// 铁吼（声骸）
//
// 数据来源：库街区 wiki 4.0 新增声骸（5★，COST 3）。
// 声骸技能仅造成伤害，不给装配者本体增益。

const wiki = {
  name: "铁吼",
  catalogueName: "铁吼（声骸）",
  currentVersion: "4.0",
  effectText: "技能描述\n使用声骸技能，召唤铁吼，对敌人造成一段77.04%和一段115.56%的衍射伤害。"
};

export default {
  name: "铁吼",
  wiki,

  apply() {
    return { source: "铁吼(主声骸)" };
  }
};

// 刻托（声骸）
//
// 数据来源：库街区 wiki 4.0 新增声骸（5★，COST 4）。
// 首位装配固定加成（自身衍射伤害 +12%）已计入角色总面板，不在此重复叠加。

const wiki = {
  name: "刻托",
  catalogueName: "刻托（声骸）",
  currentVersion: "4.0",
  effectText: "技能描述\n使用声骸技能，召唤刻托，攻击敌人造成273.60%的衍射伤害。在首位装配该声骸技能时，自身衍射伤害加成提升12.00%。"
};

export default {
  name: "刻托",
  wiki,

  apply() {
    return { source: "刻托(主声骸)" };
  }
};

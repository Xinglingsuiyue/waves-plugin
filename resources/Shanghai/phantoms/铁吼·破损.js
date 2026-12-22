// 铁吼·破损（声骸）
//
// 数据来源：库街区 wiki 4.0 新增声骸（5★，COST 3）。
// 声骸技能仅造成伤害，不给装配者本体增益。

const wiki = {
  name: "铁吼·破损",
  catalogueName: "铁吼·破损（声骸）",
  currentVersion: "4.0",
  effectText: "技能描述\n使用声骸技能，幻形为铁吼·破损，重重砸向敌人造成268.20%的衍射伤害。"
};

export default {
  name: "铁吼·破损",
  wiki,

  apply() {
    return { source: "铁吼·破损(主声骸)" };
  }
};

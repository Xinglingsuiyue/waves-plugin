// 埃巴尔V2·爆破（声骸）
//
// 数据来源：库街区 wiki 4.0 新增声骸（5★，COST 3）。
// 声骸技能仅造成伤害，不给装配者本体增益。

const wiki = {
  name: "埃巴尔V2·爆破",
  catalogueName: "埃巴尔V2·爆破（声骸）",
  currentVersion: "4.0",
  effectText: "技能描述\n使用声骸技能，召唤埃巴尔V2·爆破，重重砸向敌人造成237.60%的导电伤害。"
};

export default {
  name: "埃巴尔V2·爆破",
  wiki,

  apply() {
    return { source: "埃巴尔V2·爆破(主声骸)" };
  }
};

// 失航机鲨·疾速（声骸）
//
// 数据来源：库街区 wiki 4.0 新增声骸（5★，COST 3）。
// 声骸技能仅造成伤害，不给装配者本体增益。

const wiki = {
  name: "失航机鲨·疾速",
  catalogueName: "失航机鲨·疾速（声骸）",
  currentVersion: "4.0",
  effectText: "技能描述\n使用声骸技能，幻形为失航机鲨·疾速，从地面钻出对敌人造成107.28%的热熔伤害，随后落下攻击敌人造成三段53.64%的热熔伤害。"
};

export default {
  name: "失航机鲨·疾速",
  wiki,

  apply() {
    return { source: "失航机鲨·疾速(主声骸)" };
  }
};

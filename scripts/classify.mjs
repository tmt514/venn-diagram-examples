// Use the contributor's description of how the joke works. A character's
// occupation or family relationship alone doesn't establish the style.
const rules = [
  ['諧音梗', /諧音|同音|近音|音近|音同|(?:唸|念|讀|聽)起來(?:很)?像|(?:讀音|發音)(?:相同|相近|相似)|近似[^，。]{1,16}的讀音|借.{1,12}的音/],
  ['冷笑話', /冷笑話|冷場|冷面|好冷[喔啊哦！]|一本正經|沉默|安靜到|愣住|愣了|愣在|語塞|停頓了幾秒/],
  ['dad joke', /dad joke|老爸式|(?:老爸|爸爸)(?:每|故意|又|總|老是|照例|一如往常)|逗.{0,8}翻白眼/i],
  ['垃圾話', /垃圾話|互嗆|被嗆|挑釁|叫陣|嗆(?:我|你|他|她|對手|遍|回去)|激怒對手|干擾對手/]
]

// Skip negated descriptions. Leave the subjective 爛梗 switch to the reader.
export function inferTags({ explanation }) {
  const phrases = explanation.normalize('NFKC')
    .split(/[，,。！？!?；;\n]|但(?:是)?|而是|卻/)
    .map(phrase => phrase.split(/不是|不用|不靠|沒有|並非|毫無|不算|無關|不含|不帶|不會/)[0])
  return rules.filter(([, rule]) => phrases.some(phrase => rule.test(phrase))).map(([tag]) => tag)
}

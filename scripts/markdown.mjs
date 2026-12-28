// 提取项目文档用到的 Markdown 和 HTML 链接。保留查询串、片段和 URL 编码给调用方处理。
export function parseMarkdown(text) {
  // 外层模板用四个反引号包住三反引号的命令示例，结束标记必须足够长。
  text = text.replace(/^ *(`{3,}|~{3,})(?![`~])[^\n]*\n[\s\S]*?^ *\1[`~]*[ \t]*\r?$|<!--[\s\S]*?-->|(`+)[^\n]*?\2/gm, '')
  const urls = []
  const links = /(?:\]\(|^ {0,3}\[[^\]\n]+\]:)\s*(?:<([^>\n]+)>|((?:[^\s()]|\([^()\s]*\))+))/gm
  for (const [, quoted, plain] of text.matchAll(links)) urls.push(quoted ?? plain)
  for (const [tag] of text.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [, key, , value] of tag.matchAll(/\s(src|srcset|href)\s*=\s*(["'])(.*?)\2/gi)) {
      if (key.toLowerCase() === 'srcset') {
        for (const item of value.trim().split(/,\s+/)) urls.push(item.split(/\s+/)[0])
      } else urls.push(value)
    }
  }
  return { text, urls: urls.map(url => url.replace(/^\.\//, '')) }
}

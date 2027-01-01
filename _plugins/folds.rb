# 긴 자료를 접어 둡니다. 글에서 제목 바로 아랫줄에 {: .fold } 를 적으면,
# 그 제목부터 같은 크기이거나 더 큰 다음 제목 앞까지를 누르면 펼쳐지는 상자로 만듭니다.
# 제목은 늘 보이므로 목차와 주소(#제목)는 그대로 이어집니다.
module Folds
  HEAD = %r!<h([2-6])([^>]*?)\s*class="fold"([^>]*)>(.*?)</h\1>!m.freeze

  module_function

  def build(html, words)
    out = +""
    while (m = HEAD.match(html))
      rest = m.post_match
      stop = rest.index(/<h[1-#{m[1]}][\s>]/) || rest.index('<div class="footnotes"') || rest.length
      out << m.pre_match <<
        %(<details class="fold"><summary data-open="#{words["fold"]}" data-close="#{words["unfold"]}">) <<
        "<h#{m[1]} #{(m[2] + m[3]).strip}>#{m[4]}</h#{m[1]}></summary>\n" <<
        %(<div class="fold-body">#{rest[0...stop].strip}</div></details>\n\n)
      html = rest[stop..]
    end
    out << html
  end
end

Jekyll::Hooks.register(:documents, :post_convert) do |doc|
  next unless doc.data["layout"] == "post" && doc.content.include?('class="fold"')

  words = doc.site.data["i18n"]["site"]
  doc.content = Folds.build(doc.content, words[doc.data["code"]] || words["ko"])
end

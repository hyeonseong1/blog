# 모든 쪽의 머리말(head)을 다듬습니다.
# 1) 공유 미리보기 그림: 글은 그 글의 표지, 카테고리는 기본 표지, 나머지는 첫 화면 그림 (_plugins/covers.rb 의 share)
# 2) 두 손가락 확대: 테마가 막아 둔 것을 풉니다. 휴대폰에서 작은 수식과 그림을 키워 볼 수 있습니다.
module Head
  CARD = %r!<meta name="twitter:card" content="summary"\s*/?>!.freeze

  module_function

  def image(page)
    cover = page.data["cover"]
    first = Array(page.data["posts"] || (page.posts if page.respond_to?(:posts))).first if page.url.include?("/categories/")
    (cover && cover["share"]) ||
      (first && first.data["cover"] && Covers.drawn(page.site, "default-#{first.data["cover"]["kind"]}")) ||
      Covers.drawn(page.site, "home")
  end

  def tags(page)
    path, width, height = image(page)
    return unless path

    url = page.site.config["url"] + page.site.baseurl.to_s + Jekyll::URL.escape_path(path)
    alt = page.data.dig("cover", "alt").to_s
    out = [["property", "og:image", url], ["property", "og:image:width", width], ["property", "og:image:height", height]]
    out << ["property", "og:image:alt", CGI.escapeHTML(alt)] unless alt.empty?
    out += [["name", "twitter:card", "summary_large_image"], ["name", "twitter:image", url]]
    out.map { |kind, name, value| %(<meta #{kind}="#{name}" content="#{value}" />) }.join("\n")
  end
end

Jekyll::Hooks.register([:pages, :documents], :post_render) do |page|
  next unless page.output_ext == ".html" && page.output.include?("<head") && !page.url.start_with?("/write/")

  page.output = page.output.sub("user-scalable=no ", "")
  found = false
  card = Head.tags(page)
  page.output = page.output.sub(Head::CARD) { found = true; card } if card
  Jekyll.logger.warn "공유 그림:", "#{page.url} 에 넣을 자리를 찾지 못했습니다" unless found
end

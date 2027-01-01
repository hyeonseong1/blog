# 영어, 일본어, 중국어 화면을 만드는 코드입니다.
#
# 번역된 글은 _en, _ja, _zh 폴더에 들어 있습니다 (tools/i18n.py build 가 만듭니다).
# 여기서는 그 글들로 언어별 첫 화면, 카테고리, 태그, 아카이브, 검색 자료를 만들고
# 같은 쪽의 다른 언어 주소를 서로 이어 줍니다. 번역이 없는 글은 한국어 글로 이어집니다.
module Languages
  CODES = { "en" => "en", "ja" => "ja-JP", "zh" => "zh-CN" }.freeze

  module_function

  def words(site) = site.data["i18n"]
  def name(site, text, code) = words(site)["names"].dig(text, code) || text
  def slug(text) = Jekyll::Utils.slugify(text)

  # 언어별로 바꿔 보여 주는 site 값
  class SiteDrop < Jekyll::Drops::SiteDrop
    def setup(code)
      @code = code
      self
    end

    def posts = @posts ||= Languages.posts(@obj, @code)
    def categories = @categories ||= Languages.group(posts, "categories")
    def tags = @tags ||= Languages.group(posts, "tags")
    def title = Languages.words(@obj)["site"][@code]["title"]
    def tagline = Languages.words(@obj)["site"][@code]["tagline"]
    def description = Languages.words(@obj)["site"][@code]["description"]
  end

  def group(posts, key)
    posts.each_with_object({}) { |p, h| Array(p.data[key]).each { |n| (h[n] ||= []) << p } }
  end

  # 번역된 글, 번역이 없으면 한국어 글로 가는 항목
  def posts(site, code)
    (@posts ||= {})[[site, code]] ||= begin
      done = site.collections[code].docs.to_h { |d| [d.data["slug"], d] }
      site.posts.docs.map { |p| done[p.data["slug"]] || fallback(site, p, code) }.reverse
    end
  end

  def fallback(site, post, code)
    doc = Jekyll::Document.new(post.path, :site => site, :collection => site.collections[code])
    doc.data.merge!(post.data)
    doc.data["title"] = "#{post.data["title"]} #{words(site)["site"][code]["in_korean"]}"
    doc.data["permalink"] = post.url
    %w(categories tags).each { |k| doc.data[k] = Array(post.data[k]).map { |n| name(site, n, code) } }
    doc.content = post.content
    doc
  end

  def add(site, code, dir, data, content = "", file = "index.html")
    page = Jekyll::PageWithoutAFile.new(site, site.source, dir, file)
    page.data.merge!("lang" => CODES[code], "code" => code, "toc" => false, "comments" => false)
    page.data.merge!(data)
    page.content = content
    site.pages << page
    page
  end

  # 서로 같은 쪽인 주소를 묶어 각 쪽에 적어 둡니다: alts = { "ko" => "/...", "en" => "/en/..." }
  def link(items)
    alts = items.compact.to_h { |code, page| [code, page.url] }
    items.compact.each do |code, page|
      page.data["alts"] = alts.dup
      page.data["code"] = code
      page.data["ko_url"] = Jekyll::URL.unescape_path(alts["ko"]) if alts["ko"]
    end
  end

  def build(site)
    @posts = {}
    return unless CODES.keys.all? { |c| site.collections[c] } && words(site)

    site.posts.docs.each do |post|
      link([["ko", post]] + CODES.keys.map do |c|
        d = site.collections[c].docs.find { |x| x.data["slug"] == post.data["slug"] }
        d && [c, d]
      end)
    end

    ko = site.pages.to_h { |p| [Jekyll::URL.unescape_path(p.url), p] }
    tabs = site.collections["tabs"].docs.to_h { |t| [t.data["layout"], t] }
    search = File.read(File.join(site.theme.root, "assets/js/data/search.json")).split("---\n", 3).last
    per = site.config["paginate"]
    homes, tab_pages, groups = Hash.new { |h, k| h[k] = {} }, Hash.new { |h, k| h[k] = {} }, Hash.new { |h, k| h[k] = {} }

    CODES.each do |code, loc|
      list = posts(site, code)
      total = (list.size / per.to_f).ceil
      (1..total).each do |n|
        path = ->(i) { i < 1 || i > total ? nil : i == 1 ? "/#{code}/" : "/#{code}/page#{i}/" }
        page = add(site, code, path.(n), "layout" => "home")
        page.pager = { "page" => n, "per_page" => per, "posts" => list[(n - 1) * per, per], "total_posts" => list.size, "total_pages" => total,
                       "previous_page" => (n - 1 if n > 1), "previous_page_path" => path.(n - 1), "next_page" => (n + 1 if n < total), "next_page_path" => path.(n + 1) }
        homes[n][code] = page
      end
      %w(categories tags archives).each do |t|
        tab_pages[t][code] = add(site, code, "/#{code}/#{t}", "layout" => t, "title" => t, "collection" => "tabs")
      end
      { "categories" => "category", "tags" => "tag" }.each do |key, layout|
        group(list, key).group_by { |n, _| slug(n) }.each do |s, same|
          page = add(site, code, "/#{code}/#{key}/#{s}", "layout" => layout, "title" => same.first.first, "posts" => same.flat_map(&:last).uniq)
          groups[[key, s, code]] = page
        end
      end
      add(site, code, "/assets/js/data", { "layout" => "compress", "swcache" => true }, search, "search-#{code}.json")
    end

    homes.each { |n, by| link([(ko[n == 1 ? "/" : "/page#{n}/"] || next)].map { |p| ["ko", p] } + by.to_a) }
    tab_pages.each { |t, by| link([["ko", tabs[t]]] + by.to_a) }
    { "categories" => "categories", "tags" => "tags" }.each_key do |key|
      used = {}
      group(site.posts.docs, key).each_key do |n|
        page = ko["/#{key}/#{slug(n)}/"] or next
        others = CODES.keys.map { |c| [c, groups[[key, slug(name(site, n, c)), c]]] }.select(&:last)
        fresh = others.reject { |_, p| used[p.url] }
        link([["ko", page]] + fresh)
        others.each { |c, p| page.data["alts"][c] = p.url; used[p.url] = true }
      end
    end
  end

  def finish(page)
    return unless page.output_ext == ".html" || page.output_ext == ".json"
    site, code = page.site, page.data["code"]
    if CODES.key?(code)
      base = site.baseurl.to_s
      out = page.output.gsub(%r!(href="#{base}/)(?="|categories/|tags/|archives/|page\d+/?")!, "\\1#{code}/")
      out.gsub!("#{base}/assets/js/data/search.json", "#{base}/assets/js/data/search-#{code}.json")
      out.sub!(%r!<li class="nav-item">(\s*<a href="#{Regexp.escape(base + page.url)}")!, '<li class="nav-item active">\1') if page.data["collection"] == "tabs"
      w = words(site)["site"]
      out.gsub!(site.config["title"], w[code]["title"])
      out.gsub!(site.config.dig("social", "name"), w[code]["name"]) if page.output_ext == ".html"
      if page.data["ko_url"] && page.data["layout"] == "post"
        note = %(<p class="tr-note" lang="#{CODES[code]}"><i class="fas fa-language fa-fw"></i> #{w[code]["note"].sub("[", %(<a href="@@#{base}#{page.data["ko_url"]}" data-lang="ko">)).sub("]", "</a>")}</p>)
        out.sub!('<div class="content">', note + '<div class="content">')
      end
      page.output = out
    end
    page.output = page.output.gsub('"@@/', '"/')
  end
end

Jekyll::Hooks.register(:site, :pre_render) do |site, _|
  Languages.build(site)
  @drops = {}
end

Jekyll::Hooks.register([:pages, :documents], :pre_render) do |page, payload|
  @drops ||= {}
  code = page.data["code"]
  key = Languages::CODES.key?(code) ? code : "ko"
  @drops[key] ||= key == "ko" ? Jekyll::Drops::SiteDrop.new(page.site) : Languages::SiteDrop.new(page.site).setup(key)
  payload.instance_variable_set(:@site_drop, @drops[key])
end

Jekyll::Hooks.register([:pages, :documents], :post_render) { |page| Languages.finish(page) }

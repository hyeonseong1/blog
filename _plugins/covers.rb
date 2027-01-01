# 첫 화면 카드에 쓸 표지를 글마다 정합니다.
# 1) _data/covers.json 에 적은 표지와 문구  2) 글의 첫 그림  3) 카테고리 기본 표지
module Covers
  KINDS = { "논문 리뷰" => "paper", "선형대수학" => "algebra", "확률과 통계" => "prob", "신기한 것" => "odd" }.freeze

  module_function

  def pick(post, entry, code)
    kind = KINDS.fetch(Array(post.data["categories"]).first, "odd")
    cover = { "kind" => kind, "src" => "/assets/img/covers/default-#{kind}.svg", "alt" => "" }
    words = entry && entry[code] || {}
    if entry && entry["image"]
      image = entry["image"]
      cover["src"] = image.start_with?("/") ? image : "/assets/img/covers/#{image}.svg"
      cover["photo"] = image.start_with?("/")
    elsif (first = post.content[%r!\!\[[^\]]*\]\((/assets/[^)\s]+)\)!, 1])
      cover["src"] = first
      cover["photo"] = true
    end
    cover["alt"] = words["alt"] if words["alt"]
    cover["hook"] = words["hook"]
    cover["width"] = entry["width"] if entry
    cover
  end

  def build(site)
    data = site.data["covers"] || {}
    site.posts.docs.each do |post|
      slug = post.data["slug"]
      post.data["cover"] = pick(post, data[slug], "ko")
      %w(en ja zh).each do |code|
        doc = site.collections[code]&.docs&.find { |d| d.data["slug"] == slug }
        doc.data["cover"] = pick(post, data[slug], code) if doc
      end
    end
  end
end

Jekyll::Hooks.register(:site, :pre_render, priority: :high) { |site, _| Covers.build(site) }

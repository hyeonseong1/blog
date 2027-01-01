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
    cover["share"] = share(post.site, cover)
    cover
  end

  # 공유 미리보기 그림 [경로, 너비, 높이]. 글의 그림이면 그 그림을, 아니면 표지를 JPG로 바꿔 둔 것(tools/share.py)을 씁니다.
  # 너무 작거나 큰 그림, JPG로 바꿔 두지 않은 새 표지는 카테고리 기본 그림으로 대신합니다.
  def share(site, cover)
    if cover["photo"]
      size = measure(File.join(site.source, Jekyll::URL.unescape_path(cover["src"])))
      return [cover["src"], *size] if size && size[0] >= 400 && size[1] >= 200
    end
    drawn(site, File.basename(cover["src"], ".svg")) || drawn(site, "default-#{cover["kind"]}") || drawn(site, "home")
  end

  def drawn(site, name)
    path = "/assets/img/share/#{name}.jpg"
    [path, 1200, 630] if File.file?(File.join(site.source, path))
  end

  # PNG, GIF, JPG의 너비와 높이. 그 밖의 형식이거나 5MB를 넘으면 nil
  def measure(file)
    return unless File.file?(file) && File.size(file) < 5_000_000

    data = File.binread(file)
    return data[16, 8].unpack("N2") if data.start_with?("\x89PNG".b)
    return data[6, 4].unpack("v2") if data.start_with?("GIF8".b)
    return unless data.start_with?("\xFF\xD8".b)

    at = 2
    while at + 9 < data.bytesize && data.getbyte(at) == 0xFF
      kind = data.getbyte(at + 1)
      return data[at + 5, 4].unpack("n2").reverse if (0xC0..0xCF).cover?(kind) && ![0xC4, 0xC8, 0xCC].include?(kind)

      at += 2 + data[at + 2, 2].unpack1("n")
    end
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

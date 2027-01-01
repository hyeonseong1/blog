# 글 아래의 "이전 글"과 "다음 글"을 같은 카테고리 안에서 날짜순으로 이어 줍니다.
# 번역이 없는 글은 한국어 글로 이어집니다 (Languages.posts).
module Series
  module_function

  def build(site)
    lists = { "ko" => site.posts.docs.sort }
    Languages::CODES.each_key { |c| lists[c] = Languages.posts(site, c).reverse }
    lists.each_value do |posts|
      posts.group_by { |p| Array(p.data["categories"]).first }.each do |name, group|
        group.each_with_index do |post, i|
          post.data["series"] = {
            "name" => name, "size" => group.size,
            "older" => (brief(group[i - 1]) if i.positive?), "newer" => (brief(group[i + 1]) if group[i + 1])
          }
        end
      end
    end
  end

  def brief(post) = { "title" => post.data["title"], "url" => post.url }
end

# 언어별 목록(languages.rb)이 만들어진 뒤에 돕니다.
Jekyll::Hooks.register(:site, :pre_render, priority: :low) { |site, _| Series.build(site) }

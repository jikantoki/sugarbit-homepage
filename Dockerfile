# sugarbit official website — Apache (httpd) image
FROM httpd:2.4-alpine

# 必要なモジュールを有効化し、サイト用設定を読み込む
RUN sed -i \
      -e 's/^#\(LoadModule deflate_module .*\)/\1/' \
      -e 's/^#\(LoadModule headers_module .*\)/\1/' \
      -e 's/^#\(LoadModule expires_module .*\)/\1/' \
      -e 's/^#\(LoadModule rewrite_module .*\)/\1/' \
      -e 's/^ServerAdmin .*/ServerAdmin webmaster@enoki.xyz/' \
      -e 's/^#ServerName .*/ServerName sugarbit.enoki.xyz/' \
      /usr/local/apache2/conf/httpd.conf \
 && echo 'Include conf/extra/sugarbit.conf' >> /usr/local/apache2/conf/httpd.conf \
 && rm -rf /usr/local/apache2/htdocs/*

COPY docker/sugarbit.conf /usr/local/apache2/conf/extra/sugarbit.conf

# サイトのファイル（不要なものは .dockerignore で除外）
COPY . /usr/local/apache2/htdocs/
RUN rm -rf /usr/local/apache2/htdocs/docker

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1

cd "$(dirname "$0")/.."
while read name q i; do
  [ -f stock/$name.mp4 ] && continue
  url=$(awk -v i="$i" '$1==i && /http/ {print $NF}' "stock/cand-${q//-/ }.log" | head -1)
  [ -z "$url" ] && { echo "NOURL $name"; continue; }
  timeout 180 python3 ../stock.py get "$url" stock/$name.mp4 >/dev/null 2>&1 && echo "$name $url" >> stock/urls.txt || echo "FAIL $name"
done < stock/picks.txt
echo DONE

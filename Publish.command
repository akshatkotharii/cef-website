#!/bin/bash
# Double-click to publish the Clean Energy Forum website.
# It brings in the site builds GitHub made since last time, then sends your latest saved changes to GitHub.
# Cloudflare then updates cleanenergyforum.in in about 3 minutes.
cd "$(dirname "$0")" || exit 1
echo ""
echo "Publishing the Clean Energy Forum website..."
echo ""
git fetch -q origin main 2>/dev/null && git merge -q -X ours --no-edit origin/main 2>/dev/null
if git push origin main; then
  echo ""
  echo "Done. GitHub builds the site and Cloudflare publishes it in about 3 minutes."
else
  echo ""
  echo "That did not go through. Check your internet connection and try again."
  echo "If it keeps failing, copy the message above and send it to Claude."
fi
echo ""
read -n 1 -s -r -p "Press any key to close this window."

#!/bin/bash
# Double-click to publish the Clean Energy Forum website.
# It sends the latest saved changes in this folder to GitHub, and Cloudflare then updates cleanenergyforum.in.
cd "$(dirname "$0")" || exit 1
echo ""
echo "Publishing the Clean Energy Forum website..."
echo ""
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

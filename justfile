serve:
  hugo serve \
    --bind $(ipconfig getifaddr en0) \
    --baseURL http://$(ipconfig getifaddr en0)/

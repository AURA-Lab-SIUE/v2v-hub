ggplot(msglen,
       aes(x = length_shown)) +
  geom_histogram(binwidth = 5, fill = "#0072B2") +
  facet_wrap(~ is_gaming, labeller = label_both) +
  labs(x = "Message length (characters, capped at 120)",
       y = "Messages") +
  v2v::theme_v2v()

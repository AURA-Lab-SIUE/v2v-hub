ggplot(viewers_over_time,
       aes(x = six_hour, y = total_viewers)) +
  geom_line(linewidth = 0.9, color = "#0072B2") +
  facet_wrap(~ category, ncol = 2) +
  scale_y_continuous(labels = scales::label_comma()) +
  labs(title = "Concurrent viewers by game category",
       x = "Date (UTC, six-hour buckets)",
       y = "Total viewers in bucket") +
  v2v::theme_v2v()

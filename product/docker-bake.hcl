group "default" {
  targets = ["checkout", "product", "fixture", "isolation", "platform"]
}

group "stable" {
  targets = ["checkout", "fixture", "isolation", "platform"]
}

target "checkout" {
  context = "."
  dockerfile = "Dockerfile"
  target = "checkout"
  tags = ["codebears-checkout:local"]
}

target "product" {
  context = "."
  dockerfile = "Dockerfile"
  target = "product-test"
  tags = ["codebears-mvp-test:local"]
}

target "fixture" {
  context = "."
  dockerfile = "Dockerfile.fixtures"
  args = { BASE_IMAGE = "checkout" }
  contexts = { checkout = "target:checkout" }
  tags = ["codebears-fixture-adapters:local"]
}

target "isolation" {
  context = "."
  dockerfile = "Dockerfile.isolation-fixture"
  args = { BASE_IMAGE = "fixture" }
  contexts = { fixture = "target:fixture" }
  tags = ["codebears-isolation-fixture:local"]
}

target "platform" {
  context = "."
  dockerfile = "Dockerfile.platform-probe"
  args = { BASE_IMAGE = "checkout" }
  contexts = { checkout = "target:checkout" }
  tags = ["codebears-platform-probe:local"]
}

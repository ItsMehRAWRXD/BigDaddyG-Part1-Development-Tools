# Build Recovery Guide

## Quick Recovery Steps

### 1. Clean Build Environment
```bash
# Remove build artifacts
rm -rf build/ dist/ *.egg-info/
rm -rf node_modules/ package-lock.json
rm -rf __pycache__/ *.pyc

# Clear caches
npm cache clean --force
pip cache purge
```

### 2. Dependency Reset
```bash
# Node.js projects
rm package-lock.json
npm install

# Python projects
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall

# Java projects
mvn clean install
./gradlew clean build
```

### 3. Environment Check
```bash
# Verify versions
node --version
npm --version
python --version
pip --version

# Check PATH
echo $PATH
which node
which python
```

## Common Issues & Solutions

### Build Failures
- **Dependency conflicts**: Use `npm ls` or `pip list` to identify conflicts
- **Version mismatches**: Check `.nvmrc`, `package.json`, `requirements.txt`
- **Permission errors**: Run with appropriate permissions or fix ownership

### Runtime Errors
- **Module not found**: Verify installation and import paths
- **Port conflicts**: Check for running processes on required ports
- **Environment variables**: Ensure all required env vars are set

### Performance Issues
- **Memory errors**: Increase heap size or available memory
- **Slow builds**: Enable parallel processing, check disk space
- **Network timeouts**: Configure proxy settings, increase timeouts

## Recovery Checklist

- [ ] Clean all build artifacts
- [ ] Reset dependencies
- [ ] Verify environment setup
- [ ] Check configuration files
- [ ] Run basic smoke tests
- [ ] Validate deployment readiness

## Next Steps

1. **Immediate**: Execute quick recovery steps above
2. **Short-term**: Implement automated build health checks
3. **Long-term**: Set up CI/CD pipeline with proper error handling

## Emergency Contacts

- Build Team: [contact-info]
- DevOps: [contact-info]
- Documentation: [wiki-link]
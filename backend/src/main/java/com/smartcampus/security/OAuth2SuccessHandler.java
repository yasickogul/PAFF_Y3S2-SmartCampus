package com.smartcampus.security;

import com.smartcampus.model.User;
import com.smartcampus.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    @Value("${app.frontend-redirect-url}")
    private String frontendRedirectUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email  = oAuth2User.getAttribute("email");
        String name   = oAuth2User.getAttribute("name");
        String sub    = oAuth2User.getAttribute("sub");
        String avatar = oAuth2User.getAttribute("picture");

        User user = userRepository.findByOauthSub(sub)
            .orElseGet(() -> userRepository.findByEmail(email)
                .orElse(User.builder()
                    .name(name).email(email)
                    .oauthProvider("google").oauthSub(sub)
                    .avatarUrl(avatar).role(User.Role.USER)
                    .build()));

        user.setAvatarUrl(avatar);
        user.setName(name);
        user.setOauthSub(sub);
        userRepository.save(user);

        String token = tokenProvider.generateToken(user);
        getRedirectStrategy().sendRedirect(request, response,
            frontendRedirectUrl + "/auth/callback?token=" + token);
    }
}
